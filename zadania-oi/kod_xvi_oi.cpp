// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kody tworza drzewo, a nacisniecia przyciskow to jego przejscie DFS. Stan dekodera to wezel drzewa.
// 2. Zbior S: wezly, w ktorych dekoder moze byc na poczatku znaku (po utracie bitow). Znak c jest synchronizujacy,
//    gdy z kazdego v z S po przeczytaniu c dekoder jest w korzeniu.
// 3. Wszystkie sufiksy slowa bedace wezlami daja linki z automatu Aho-Corasick, a same kody - linki slownikowe.
// 4. Start dekodera od pozycji b w slowie: gdy slowo[b+1..d] jest kodem, start b "skleja sie" ze startem d.
//    Schodzac po drzewie trzymamy, ktore starty sa oznaczone i ile oznaczonych klas jeszcze sie nie skleilo.
// 5. v jest w S, gdy z pozycja |v| skleil sie start i, dla ktorego v[1..i] jest koncowka jakiegos kodu.
// 6. A[p]: istnieje v z S takie, ze v+p jest kodem (dekoder resetuje sie po p). B[c]: v+c jest wezlem wewnetrznym.
//    Znak c jest dobry, gdy nie ma B[c], a wszystkie starty po prefiksach z A skleily sie z koncem c.
// 7. Praca jest ograniczona przez sume dlugosci kodow (10^8).
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

const int N=1500005;
int go[N][2],fail[N],dict[N],dep[N],st[N],cnt[N];
bool leaf[N],Z[N],A[N],B[N],M[N];        // M, cnt i st sa indeksowane glebokoscia

void solve(){
    int n;
    string s;
    cin>>n>>s;
    // budowa drzewa
    int nodes=1,d=0;
    for(char c:s){
        if(c=='X') leaf[st[d]]=true;
        else if(c=='B') d--;
        else{
            go[st[d]][c-'0']=nodes;
            dep[nodes]=d+1;
            st[++d]=nodes++;
        }
    }
    // linki: najdluzszy sufiks bedacy wezlem (fail) i bedacy kodem (dict)
    vector<int> q;
    q.reserve(nodes);
    q.pb(0);
    for(int i=0;i<(int)q.size();i++){
        int u=q[i];
        for(int a:{0,1}){
            if(leaf[u]) go[u][a]=go[fail[u]][a];
            else{
                int v=go[u][a];
                fail[v]=u ? go[fail[u]][a] : 0;
                dict[v]=leaf[fail[v]] ? fail[v] : dict[fail[v]];
                q.pb(v);
            }
        }
    }
    // Z: wezly bedace koncowkami kodow
    for(int i=nodes-1;i>=0;i--){
        int u=q[i];
        if(leaf[u]) Z[u]=true;
        if(Z[u]) Z[fail[u]]=true;
    }
    // przejscie 1: M[d] mowi, czy wezel na glebokosci d jest w S; wyznaczamy A i B
    M[0]=true;
    d=0;
    for(char c:s){
        if(c=='X') continue;
        if(c=='B'){ d--; continue; }
        int v=go[st[d]][c-'0'];
        st[++d]=v;
        M[d]=Z[v];
        for(int y=dict[v];y;y=dict[y]) if(M[d-dep[y]]){
            M[d]=true;
            if(!leaf[v]) B[y]=true;
        }
        if(leaf[v]) for(int x=fail[v];x;x=fail[x]) if(M[d-dep[x]]) A[x]=true;
    }
    // przejscie 2: M[d] - czy z pozycja d skleil sie start oznaczony, cnt - ile takich klas jeszcze zyje
    vector<int> res;
    M[0]=false;
    d=0;
    int id=0;
    for(char c:s){
        if(c=='B') d--;
        else if(c=='X'){
            id++;
            if(!B[st[d]] && cnt[d]==M[d]) res.pb(id);
        }else{
            int v=go[st[d]][c-'0'];
            st[++d]=v;
            M[d]=A[v];
            cnt[d]=cnt[d-1];
            for(int y=dict[v];y;y=dict[y]) if(M[d-dep[y]]) M[d]=true, cnt[d]--;
            cnt[d]+=M[d];
        }
    }
    cout<<res.size()<<'\n';
    for(int x:res) cout<<x<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
