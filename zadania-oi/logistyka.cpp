// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kierowca z limitem >= s moze prowadzic jedna ciezarowke cala trase (wiecej i tak nie moze). Niech bedzie ich k.
// 2. Pozostale c-k ciezarowek musza obsluzyc inni kierowcy. Da sie to zrobic dokladnie wtedy, gdy suma ich limitow
//    wynosi co najmniej (c-k)*s (kazdy ma limit < s, wiec mozna ich ukladac jeden za drugim).
// 3. Wczytujemy zdarzenia z gory, skalujemy wartosci i trzymamy dwa drzewa Fenwicka: liczbe i sume limitow.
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

const int N=1000005;
char t_[N],in_[1<<16];
int a[N],b[N],cur[N],cnt[N];
ll sum_[N];
vector<int> v;

int gc(){
    static size_t p=0,k=0;
    if(p==k) k=fread(in_,1,sizeof(in_),stdin), p=0;
    return k ? in_[p++] : -1;
}
int rd(){
    int c=gc(),x=0;
    while(c<'0' || c>'9') c=gc();
    for(;c>='0' && c<='9';c=gc()) x=x*10+c-'0';
    return x;
}
void add(int i,int s){  // dodaje (s=1) lub usuwa (s=-1) limit o numerze i
    for(int x=v[i-1]*s;i<=(int)v.size();i+=i&-i) cnt[i]+=s, sum_[i]+=x;
}

void solve(){
    int n=rd(),m=rd(),drivers=0;  // drivers - kierowcy z dodatnim limitem
    (void)n;
    for(int i=0;i<m;i++){
        int c=gc();
        while(c!='U' && c!='Z') c=gc();
        t_[i]=c, a[i]=rd(), b[i]=rd();
        if(c=='U' && b[i]) v.pb(b[i]);
    }
    sort(v.begin(),v.end());
    v.erase(unique(v.begin(),v.end()),v.end());
    for(int i=0;i<m;i++){
        int p=lower_bound(v.begin(),v.end(),b[i])-v.begin();
        if(t_[i]=='U'){
            int& x=cur[a[i]];
            if(x) add(x,-1), drivers--;
            x=b[i] ? p+1 : 0;
            if(x) add(x,1), drivers++;
        }
        else{
            ll s=0;
            int k=drivers;  // kierowcy z limitem >= s
            for(;p;p-=p&-p) s+=sum_[p], k-=cnt[p];
            cout<<(s>=(ll)(a[i]-k)*b[i] ? "TAK" : "NIE")<<'\n';
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
