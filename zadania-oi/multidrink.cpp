// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bierzemy sciezke p_0=1,...,p_k=n w drzewie. Z kazdego p_i zwisaja poddrzewa, razem tworza one "grupe" i.
//    Grupy mozna odwiedzac po kolei.
// 2. Miedzy grupami da sie przejsc: p_i -> p_(i+1), p_i -> dziecko p_(i+1) albo dziecko p_i -> p_(i+1).
// 3. Grupe przechodzimy wiec na jeden ze sposobow (P - sam wierzcholek, C - jego dziecko):
//    - bez dzieci: P->P,
//    - P->C lub C->P: co najwyzej jedno dziecko nie jest lisciem,
//    - C->C: co najmniej dwoje dzieci, w tym co najwyzej dwoje nie jest liscmi.
// 4. Wejscie przez C jest mozliwe tylko po wyjsciu P. Zaczynamy w P (wierzcholek 1) i konczymy w P (wierzcholek n).
// 5. Wewnatrz zwisajacego poddrzewa kazdy wierzcholek moze miec co najwyzej jedno dziecko niebedace lisciem (gasienica).
//    Przejscie z c do dziecka c: c, odwrocone przejscie dziecka-nie-liscia, liscie.
// 6. Sposob dla kazdej grupy wybieramy programowaniem dynamicznym po rodzaju wyjscia.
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

typedef pair<int,int> pii;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

vector<vector<int>> g;
bool fail_=false;

bool leaf(int v){ return g[v].size()==1; }

// trasa od p do jednego z dzieci z listy kids, odwiedzajaca cale ich poddrzewa
vector<int> down(int p,vector<int> kids){
    vector<int> f,b;  // poczatek trasy i odwrocony koniec
    for(bool rev=false;;rev=!rev){
        (rev ? b : f).pb(p);
        int big=0;
        for(int u:kids){
            if(leaf(u)) (rev ? f : b).pb(u);
            else if(big) fail_=true;
            else big=u;
        }
        if(!big || fail_) break;
        kids.clear();
        for(int u:g[big]) if(u!=p) kids.pb(u);
        p=big;
    }
    f.insert(f.end(),b.rbegin(),b.rend());
    return f;
}

void solve(){
    int n=rd();
    g.resize(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    // sciezka od 1 do n
    vector<int> par(n+1),q={1},path;
    vector<bool> on(n+1);
    for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]) if(u!=par[q[i]]) par[u]=q[i], q.pb(u);
    for(int v=n;v;v=par[v]) path.pb(v), on[v]=true;
    reverse(path.begin(),path.end());
    int k=path.size();
    vector<vector<int>> kids(k);
    // from[i][wyjscie] = {wejscie w grupie i, wyjscie z grupy i-1}; 0 - P, 1 - C, -1 - brak
    vector<array<pii,2>> from(k,{pii(-1,-1),pii(-1,-1)});
    bool ok[2]={true,false};
    for(int i=0;i<k;i++){
        int big=0;
        for(int u:g[path[i]]) if(!on[u]) kids[i].pb(u), big+=!leaf(u);
        // nie-liscie na poczatek
        stable_partition(kids[i].begin(),kids[i].end(),[](int u){ return !leaf(u); });
        int h=kids[i].size();
        bool nx[2]={false,false};
        for(int x=0;x<2;x++) if(ok[x]){
            auto go=[&](int in,int out){ nx[out]=true, from[i][out]={in,x}; };
            bool c=!x && i;  // czy mozna wejsc przez dziecko
            if(!h) go(0,0);
            else{
                if(big<=1) go(0,1);
                if(big<=1 && c) go(1,0);
                if(big<=2 && h>=2 && c) go(1,1);
            }
        }
        ok[0]=nx[0], ok[1]=nx[1];
    }
    if(!ok[0]){ cout<<"BRAK\n"; return; }
    vector<int> res;  // budujemy od konca
    for(int i=k-1,out=0;i>=0;i--){
        auto [in,prev]=from[i][out];
        vector<int> s;
        if(in && out){
            s=down(path[i],{kids[i][0]});
            reverse(s.begin(),s.end());
            s.pop_back();
            vector<int> t=down(path[i],vector<int>(kids[i].begin()+1,kids[i].end()));
            s.insert(s.end(),t.begin(),t.end());
        }
        else{
            s=down(path[i],kids[i]);
            if(in) reverse(s.begin(),s.end());
        }
        res.insert(res.end(),s.rbegin(),s.rend());
        out=prev;
    }
    if(fail_){ cout<<"BRAK\n"; return; }
    for(int i=n-1;i>=0;i--) cout<<res[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
