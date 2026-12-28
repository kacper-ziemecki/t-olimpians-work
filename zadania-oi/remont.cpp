// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zmienna x_i mowi, czy paski i, i+1 malujemy walkiem (kolory sa wtedy wyznaczone). Kazdy pasek
//    musi byc pomalowany: x_i lub x_(i+1), a takze pierwsza i ostatnia zmienna sa prawdziwe.
// 2. Walkow nie mozna powtarzac: wsrod miejsc z ta sama para kolorow najwyzej jedno x jest
//    prawdziwe. To jest problem 2-SAT.
// 3. Warunek "najwyzej jedno" zapisujemy liniowo: p_u = "cos sposrod elementow grupy do u
//    wlacznie jest wybrane". Dla kolejnych u, v w grupie: x_u => p_u, p_u => p_v, p_u => nie x_v.
// 4. Odpowiedz to TAK, gdy zadna zmienna nie jest w jednej silnie spojnej skladowej ze swoim
//    zaprzeczeniem.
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

// 2-SAT: literal 2*i = zmienna i, 2*i+1 = jej zaprzeczenie
struct Sat{
    int n;
    vector<pii> e;
    Sat(int vars):n(2*vars){}
    void orr(int a,int b){ e.pb({a^1,b}); e.pb({b^1,a}); }

    bool ok(){
        vector<int> st(n+1),g(e.size()),low(n),num(n),id(n,-1),stk,call;
        for(auto &x:e) st[x.first]++;
        for(int i=1;i<=n;i++) st[i]+=st[i-1];
        for(auto &x:e) g[--st[x.first]]=x.second;
        vector<int> it(st.begin(),st.end()-1);
        int t=0,k=0;
        // algorytm Tarjana bez rekurencji
        for(int r=0;r<n;r++){
            if(num[r]) continue;
            call.pb(r);
            while(!call.empty()){
                int v=call.back();
                if(!num[v]) num[v]=low[v]=++t, stk.pb(v);
                else if(it[v]>st[v]){ // wlasnie wrocilismy z syna
                    int u=g[it[v]-1];
                    if(id[u]<0) low[v]=min(low[v],low[u]);
                }
                bool down=false;
                while(it[v]<st[v+1] && !down){
                    int u=g[it[v]++];
                    if(!num[u]) call.pb(u), down=true;
                    else if(id[u]<0) low[v]=min(low[v],num[u]);
                }
                if(down) continue;
                call.pop_back();
                if(low[v]==num[v]){
                    int u;
                    do{ u=stk.back(); stk.pop_back(); id[u]=k; }while(u!=v);
                    k++;
                }
            }
        }
        for(int i=0;i<n;i+=2) if(id[i]==id[i+1]) return false;
        return true;
    }
};

void solve(){
    for(int t=rd();t;t--){
        int n=rd(),m=n-1;
        rd();
        vector<int> a(n);
        for(int &x:a) x=rd();
        Sat s(2*m); // zmienne x_0..x_(m-1), potem p_0..p_(m-1)
        vector<array<int,3>> o;
        for(int i=0;i<m;i++){
            o.pb({a[i],a[i+1],i});
            if(i) s.orr(2*i-2,2*i);
        }
        s.orr(0,0);
        s.orr(2*m-2,2*m-2);
        sort(o.begin(),o.end());
        for(int i=1;i<m;i++){
            if(o[i][0]!=o[i-1][0] || o[i][1]!=o[i-1][1]) continue;
            int u=o[i-1][2],v=o[i][2],pu=2*(m+u),pv=2*(m+v);
            s.orr(2*u^1,pu);
            s.orr(pu^1,pv);
            s.orr(pu^1,2*v^1);
        }
        cout<<(s.ok() ? "TAK" : "NIE")<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
