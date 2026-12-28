// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapiszmy pozycje laptopa jako p = q*d + r. Miedzy dwoma kolejnymi nieruszonymi laptopami i, j miesci sie
//    floor((p[j]-p[i])/d)-1 = q[j]-q[i]-1-[r[j]<r[i]] nowych.
// 2. Z wartownikami na -d (r=0) i na w (r=w mod d) lawka miesci floor(w/d) minus liczba spadkow reszt r
//    w ciagu nieruszonych laptopow. Zatem trzeba zostawic jak najwiecej laptopow przy ograniczonej liczbie spadkow.
// 3. W jednej lawce: dp[e][i] = najwiecej zostawionych, gdy ostatni jest i, a spadkow jest najwyzej e.
//    Poprzedni j ma r[j]<=r[i] (to samo e) albo jest dowolny (e-1). Drzewo Fenwicka z maksimum daje O(n^2 log n).
// 4. Wyniki lawek laczymy plecakiem (max,+) po liczbie spadkow - lacznie O(n^2).
// 5. W zapytaniu wolno stracic C-n-m miejsc, gdzie C = l*floor(w/d). Gdy to ujemne - wynik -1.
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

// szybkie wczytywanie liczb calkowitych
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int n=rd(),q=rd();
    ll d=rd(),l=rd(),w=rd();
    vector<vector<ll>>bench(l+1);
    for(int i=0;i<n;i++){
        ll k=rd(),p=rd();
        bench[k].pb(p);
    }
    vector<int>tot={0}; // tot[e] - najwiecej zostawionych przy co najwyzej e spadkach
    for(auto &p:bench){
        if(p.empty()) continue;
        sort(p.begin(),p.end());
        int c=p.size();
        vector<ll>r={0}; // reszty razem z wartownikami
        for(ll x:p) r.pb(x%d);
        r.pb(w%d);
        auto s=r;
        sort(s.begin(),s.end());
        vector<int>rk(c+2),prev(c+2,-1),dp(c+2),one(c+2);
        for(int i=0;i<c+2;i++) rk[i]=upper_bound(s.begin(),s.end(),r[i])-s.begin();
        for(int e=0;e<=c+1;e++){
            vector<int>f(c+3,0); // maksima prefiksowe po reszcie; wartownik ma wynik 0 i najmniejsza reszte
            int any=-1;          // maksimum z dp[e-1][j] dla j<i
            dp[0]=0;
            for(int i=1;i<=c+1;i++){
                if(e) any=max(any,prev[i-1]);
                int b=any;
                for(int x=rk[i];x;x-=x&-x) b=max(b,f[x]);
                dp[i]=b+(i<=c); // prawy wartownik nie jest laptopem
                for(int x=rk[i];x<=c+2;x+=x&-x) f[x]=max(f[x],dp[i]);
            }
            one[e]=dp[c+1];
            prev=dp;
        }
        vector<int>nw(tot.size()+c+1); // dolaczamy lawke do plecaka
        for(int i=0;i<(int)tot.size();i++)
            for(int e=0;e<=c+1;e++) nw[i+e]=max(nw[i+e],tot[i]+one[e]);
        tot=nw;
    }
    ll C=l*(w/d);
    while(q--){
        ll free=C-n-rd(); // ile miejsc mozna stracic
        if(free<0) cout<<-1<<endl;
        else cout<<n-tot[min<ll>(free,tot.size()-1)]<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
