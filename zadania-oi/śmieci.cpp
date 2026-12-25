// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ulica, ktorej stan ma sie zmienic, musi byc przejechana nieparzyscie wiele razy, a pozostale parzyscie.
// 2. Kazdy kurs zmienia parzystosc dwoch ulic przy skrzyzowaniu, wiec przy kazdym skrzyzowaniu liczba ulic
//    do zmiany musi byc parzysta. To tez wystarcza.
// 3. Graf ulic do zmiany rozkladamy na cykle: idziemy dowolnymi nieuzytymi ulicami, a gdy wrocimy na
//    skrzyzowanie lezace na biezacej sciezce, zdejmujemy ze stosu caly cykl proste.
// 4. Kazda ulica jest uzyta raz: O(n+m).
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

void solve(){
    int n=rd(),m=rd();
    vector<int> deg(n+2);
    vector<pii> e;
    while(m--){
        int a=rd(),b=rd(),s=rd(),t=rd();
        if(s!=t) e.pb({a,b}), deg[a]++, deg[b]++;
    }
    for(int v=1;v<=n;v++) if(deg[v]%2){ cout<<"NIE\n"; return; }
    // listy ulic: adj[beg[v]..beg[v+1])
    vector<int> beg(n+2),adj(2*e.size());
    for(int v=1;v<=n;v++) beg[v+1]=beg[v]+deg[v];
    vector<int> it(beg.begin(),beg.end());
    for(int i=0;i<(int)e.size();i++) adj[it[e[i].first]++]=i, adj[it[e[i].second]++]=i;
    it=beg;
    vector<char> used(e.size()),on(n+1);
    vector<int> st,out;                   // out: kolejne cykle w postaci dlugosc, wierzcholki
    int cycles=0;
    for(int s=1;s<=n;s++){
        int v=s;
        st={s};
        on[s]=1;
        while(true){
            while(it[v]<beg[v+1] && used[adj[it[v]]]) it[v]++;
            if(it[v]==beg[v+1]) break;    // stopnie sa parzyste, wiec na stosie zostal tylko poczatek
            int i=adj[it[v]];
            used[i]=1;
            v^=e[i].first^e[i].second;
            if(!on[v]){ on[v]=1; st.pb(v); continue; }
            size_t at=out.size();
            out.pb(0);
            out.pb(v);
            while(st.back()!=v) out.pb(st.back()), on[st.back()]=0, st.pop_back();
            out.pb(v);
            out[at]=out.size()-at-2;
            cycles++;
        }
        on[s]=0;
    }
    cout<<cycles<<'\n';
    for(size_t i=0;i<out.size();){
        int k=out[i]+2;
        for(int j=0;j<k;j++) cout<<out[i+j]<<(j+1<k?' ':'\n');
        i+=k;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
