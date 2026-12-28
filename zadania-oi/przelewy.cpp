// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech t[v] to liczba operacji osoby v. Przez krawedz miedzy v i rodzicem p przechodzi netto
//    t[v]-t[p] bajtalarow, a musi przejsc nadmiar poddrzewa v, czyli suma (x-y) w poddrzewie.
// 2. Suma wszystkich sald sie nie zmienia, wiec potrzebna jest rownosc sum x i y. Wtedy
//    wartosci t sa wyznaczone z dokladnoscia do stalej - idac od korzenia.
// 3. Suma jest najmniejsza, gdy najmniejsze t wynosi 0.
// 4. Wartosci t sa rzedu 10^18, a ich suma rzedu 10^24 nie miesci sie w 64 bitach, wiec
//    sumujemy osobno czesc / 10^9 i reszte.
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
    int n=rd();
    vector<ll> s(n+1),t(n+1);
    for(int i=1;i<=n;i++) s[i]=rd();
    for(int i=1;i<=n;i++) s[i]-=rd();
    // listy sasiedztwa w jednej tablicy
    vector<int> st(n+2),g(2*n),a(n-1),b(n-1),par(n+1),q={1};
    for(int i=0;i<n-1;i++) a[i]=rd(), b[i]=rd(), st[a[i]]++, st[b[i]]++;
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<n-1;i++) g[--st[a[i]]]=b[i], g[--st[b[i]]]=a[i];
    for(int i=0;i<(int)q.size();i++)
        for(int v=q[i],j=st[v];j<st[v+1];j++)
            if(g[j]!=par[v]) par[g[j]]=v, q.pb(g[j]);
    for(int i=n-1;i;i--) s[par[q[i]]]+=s[q[i]];
    if(s[1]){ cout<<"NIE"<<endl; return; }
    for(int i=1;i<n;i++) t[q[i]]=t[par[q[i]]]+s[q[i]];
    ll mn=*min_element(t.begin()+1,t.end()),hi=0,lo=0;
    const ll B=1000000000;
    for(int i=1;i<=n;i++) hi+=(t[i]-mn)/B, lo+=(t[i]-mn)%B;
    hi+=lo/B;
    lo%=B;
    cout<<"TAK"<<endl;
    if(hi) cout<<hi<<setw(9)<<setfill('0');
    cout<<lo<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
