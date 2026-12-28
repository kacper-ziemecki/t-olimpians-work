// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczba d-cyfrowa ma miec d dzielnikow (d=1..9; 10^9 odpada). Mozliwe postacie: p^(d-1),
//    a ponadto d=4: pq, d=6: p^2*q, d=8: p^3*q i pqr, d=9: (pq)^2.
// 2. G(d,x) = ile liczb <= x ma d dzielnikow. Wszystkie postacie liczymy przegladajac mniejsze
//    liczby pierwsze i dodajac pi(x / iloczyn) - liczbe mozliwosci dla najwiekszej.
// 3. Dla d=8 par p<q z p*q*q<x jest kilka tysiecy, a pi potrzebujemy do 10^8/6, wiec
//    wystarczy jedno sito z tablica pi.
// 4. Odpowiedz dla [a,b] to F(b)-F(a-1), gdzie F sumuje po d liczby d-cyfrowe.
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

const int N=16700000;
int pi[N+1];      // ile liczb pierwszych <= i
vector<int> pr;   // liczby pierwsze
int pw[11];       // potegi 10

int G(int d,int x){
    if(d==1) return x>=1;
    int res=0;
    for(int p:pr){ // p^(d-1)
        ll y=1;
        for(int i=1;i<d && y<=x;i++) y*=p;
        if(y>x) break;
        res++;
        if(d==2) return pi[x];
    }
    if(d==4) // pq, p<q
        for(int i=0;(ll)pr[i]*pr[i]<x;i++) res+=pi[x/pr[i]]-i-1;
    if(d==9){ // (pq)^2, p<q
        int s=sqrt((double)x);
        while((ll)s*s>x) s--;
        while((ll)(s+1)*(s+1)<=x) s++;
        for(int i=0;pr[i]*pr[i]<s;i++) res+=pi[s/pr[i]]-i-1;
    }
    if(d==6 || d==8) // p^2*q albo p^3*q, p!=q
        for(int p:pr){
            ll y=(ll)p*p*(d==8 ? p : 1);
            if(2*y>x) break;
            res+=pi[x/y]-(p<=x/y);
        }
    if(d==8) // pqr, p<q<r
        for(int i=0;(ll)pr[i]*pr[i]*pr[i]<x;i++)
            for(int j=i+1;(ll)pr[i]*pr[j]*pr[j]<x;j++) res+=pi[x/(pr[i]*pr[j])]-j-1;
    return res;
}

int F(int x){
    static int before[11]; // before[d] = G(d, 10^(d-1)-1)
    static bool ready=false;
    static int full[11];   // liczba wszystkich d-cyfrowych liczb kompletnych
    if(!ready){
        ready=true;
        for(int d=1;d<10;d++) before[d]=G(d,pw[d-1]-1), full[d]=G(d,pw[d]-1)-before[d];
    }
    int res=0;
    for(int d=1;d<10 && pw[d-1]<=x;d++)
        res+=x>=pw[d]-1 ? full[d] : G(d,x)-before[d];
    return res;
}

void solve(){
    pw[0]=1;
    for(int i=1;i<10;i++) pw[i]=pw[i-1]*10;
    vector<bool> comp(N+1);
    for(int i=2;i<=N;i++){
        pi[i]=pi[i-1];
        if(comp[i]) continue;
        pi[i]++;
        pr.pb(i);
        for(ll j=(ll)i*i;j<=N;j+=i) comp[j]=true;
    }
    int t;
    cin>>t;
    while(t--){
        int a,b;
        cin>>a>>b;
        cout<<F(b)-F(a-1)<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
