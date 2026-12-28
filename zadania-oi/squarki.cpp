// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech x1<x2<x3<... Po posortowaniu sum najmniejsza to x1+x2, a druga to x1+x3.
// 2. Sume x2+x3 moga poprzedzac tylko sumy x1+x_j, wiec jest wsrod pierwszych n sum. Sprawdzamy kazda rozna wartosc.
// 3. Z trzech sum wyliczamy x1, x2, x3 i usuwamy te sumy.
// 4. Dalej zachlannie: najmniejsza pozostala suma to zawsze x1 + kolejny squark. Usuwamy jego sumy ze wszystkimi
//    poprzednimi, a gdy ktorejs brakuje, kandydat odpada.
// 5. Rozni kandydaci daja rozne x1, wiec rozwiazania sie nie powtarzaja. Koszt O(n^3 log n) z szybkim odpadaniem.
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

int n;
vector<int> val,cnt;

// usuwa jedna sume s, false gdy jej nie ma
bool take(vector<int>& c,int s){
    int i=lower_bound(val.begin(),val.end(),s)-val.begin();
    return i<(int)val.size() && val[i]==s && c[i]-->0;
}
// odtwarza masy, zakladajac x1+x2=a, x1+x3=b, x2+x3=d; pusty wektor, gdy sie nie da
vector<int> build(int a,int b,int d){
    if((a+b-d)%2 || a+b-d<=0) return {};
    int x1=(a+b-d)/2;
    vector<int> x={x1,a-x1,b-x1},c=cnt;
    if(x[0]>=x[1] || x[1]>=x[2] || !take(c,a) || !take(c,b) || !take(c,d)) return {};
    int i=0;
    while((int)x.size()<n){
        while(!c[i]) i++;
        int y=val[i]-x1;
        if(y<=x.back()) return {};
        for(int z:x) if(!take(c,y+z)) return {};
        x.pb(y);
    }
    return x;
}

void solve(){
    n=rd();
    vector<int> s(n*(n-1)/2);
    for(int& x:s) x=rd();
    sort(s.begin(),s.end());
    for(int x:s){
        if(val.empty() || val.back()!=x) val.pb(x), cnt.pb(0);
        cnt.back()++;
    }
    vector<vector<int>> res;
    for(int i=2;i<(int)s.size() && i<=n;i++) if(i==2 || s[i]!=s[i-1]){
        vector<int> x=build(s[0],s[1],s[i]);
        if(!x.empty()) res.pb(x);
    }
    cout<<res.size()<<'\n';
    for(auto& x:res) for(int i=0;i<n;i++) cout<<x[i]<<(i==n-1 ? '\n' : ' ');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
