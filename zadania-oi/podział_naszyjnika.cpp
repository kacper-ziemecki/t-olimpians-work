// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Podzial to dwa ciecia, a fragment miedzy nimi musi zawierac kazdy kolor w calosci albo wcale.
// 2. Kazdemu koralikowi dajemy losowa liczbe 64-bitowa, a ostatniemu koralikowi koloru taka, by suma koloru byla rowna 0.
//    Fragment jest dobry dokladnie wtedy (z ogromnym prawdopodobienstwem), gdy suma jego liczb to 0.
// 3. Szukamy wiec par rownych sum prefiksowych. Grupa t rownych sum daje t(t-1)/2 sposobow.
// 4. Najmniejsza roznica |n-2*dlugosc|: w grupie idziemy dwoma wskaznikami, szukajac odleglosci najblizszej n/2.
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
typedef unsigned long long ull;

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

int r[1000005],left_[1000005];
ull sum_[1000005];
pair<ull,int> h[1000005];

void solve(){
    int n=rd();
    rd();  // liczba kolorow nie jest potrzebna
    for(int i=0;i<n;i++) r[i]=rd(), left_[r[i]]++;
    mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());
    ull s=0;
    for(int i=0;i<n;i++){
        h[i]={s,i};  // ciecie przed koralikiem i
        ull x=--left_[r[i]] ? rng() : -sum_[r[i]];
        sum_[r[i]]+=x;
        s+=x;
    }
    sort(h,h+n);
    ll res=0;
    int best=n;
    for(int i=0,j;i<n;i=j){
        for(j=i;j<n && h[j].first==h[i].first;j++);
        res+=(ll)(j-i)*(j-i-1)/2;
        for(int a=i,b=i;a<j;a++){
            while(b+1<j && 2*(h[b].second-h[a].second)<n) b++;
            for(int c:{b-1,b}) if(c>a) best=min(best,abs(n-2*(h[c].second-h[a].second)));
        }
    }
    cout<<res<<' '<<best<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
