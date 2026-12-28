// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech R[i] = liczba drog z pola (i,i) do konca. Przez pola U=(i,i+1) i L=(i+1,i) mamy R[i] = 2R[i+1] (albo 1 przez jedno z nich).
// 2. Z pola U mozna otworzyc korytarz w prawo do ostatniej kolumny, a z L w dol do ostatniego wiersza. Korytarz dodaje 1 droge,
//    ale przecieka tez do pola U (L) nastepnego kroku, wiec dodaje rowniez drogi stamtad.
// 3. Dwa kroki, z korytarzami tylko w pierwszym, daja przejscia K = a*R + b dla
//    (a,b) = (2,0),(2,1),(3,1),(3,2),(4,0),(5,1),(6,2) - sprawdzamy wszystkie 64 ustawienia pol.
// 4. Rozkladamy K od konca: rekurencja z zapamietywaniem szuka najmniejszej liczby krokow. Stanow jest kilka tysiecy.
// 5. Baza to ostatni kwadrat 3x3, w ktorym da sie uzyskac 1, 2, 3 lub 6 drog. Dla K <= 10^18 rozmiar wychodzi ok. 60.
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

typedef long long ll;
typedef pair<int,int> pii;

struct opt{ int a,b,mask; };                 // mask: u0,l0,u1,l1,e,f
vector<opt> op;
unordered_map<ll,pii> memo;                  // K -> (kroki, numer przejscia; -1 = pojedyncze podwojenie)

bool base(ll k){ return k==1 || k==2 || k==3 || k==6; }

int f(ll k){
    if(base(k)) return 0;
    if(k<1) return 1000;
    auto it=memo.find(k);
    if(it!=memo.end()) return it->second.first;
    pii r={1000,-1};
    if(k%2==0) r={f(k/2)+1,-1};
    for(int i=0;i<(int)op.size();i++)
        if(k>op[i].b && (k-op[i].b)%op[i].a==0)
            r=min(r,{f((k-op[i].b)/op[i].a)+2,i});
    memo[k]=r;
    return r.first;
}

void solve(){
    ll k;
    cin >> k;
    if(k==0){
        cout << "2\n.#\n#.\n";
        return;
    }
    for(int m=0;m<64;m++){
        int u0=m&1,l0=m>>1&1,u1=m>>2&1,l1=m>>3&1,e=m>>4&1,g=m>>5&1;
        if((e && !u0) || (g && !l0)) continue;
        int a=0,b=0;
        if(u0) a+=u1+l1+e*u1, b+=e;
        if(l0) a+=u1+l1+g*l1, b+=g;
        if(a>=2) op.pb({a,b,m});
    }
    f(k);
    vector<array<int,4>> st;                 // kolejne kroki: czy U, L, korytarz w prawo, korytarz w dol
    while(!base(k)){
        int i=memo[k].second;
        if(i<0){
            st.pb({1,1,0,0});
            k/=2;
            continue;
        }
        int m=op[i].mask;
        st.pb({m&1,m>>1&1,m>>4&1,m>>5&1});
        st.pb({m>>2&1,m>>3&1,0,0});
        k=(k-op[i].b)/op[i].a;
    }
    int s=st.size(),n=s+3;
    vector<string> g(n,string(n,'#'));
    for(int i=0;i<n;i++) g[i][n-1]=g[n-1][i]='.';  // ostatnia kolumna i wiersz zbieraja korytarze
    for(int i=0;i<s;i++){
        g[i][i]='.';
        if(st[i][0]) g[i][i+1]='.';
        if(st[i][1]) g[i+1][i]='.';
        for(int j=i+2;j<n;j++){
            if(st[i][2]) g[i][j]='.';
            if(st[i][3]) g[j][i]='.';
        }
    }
    // baza
    g[s][s]=g[s][s+1]='.';
    if(k%2==0) g[s+1][s]='.';
    if(k%3==0) g[s+1][s+1]='.';
    cout << n << '\n';
    for(auto &r:g) cout << r << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
