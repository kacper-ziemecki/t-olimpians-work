// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. f[i][j] - najwieksza liczba wspolnych par dla prefiksow dlugosci i, j. Jesli a_i=b_j=x, to ostatnia pare bierzemy
//    z poprzednim wystapieniem x w obu ciagach: f[i][j]=f[pa(i)-1][pb(j)-1]+1. Poza tym maksimum z f[i-1][j] i f[i][j-1].
// 2. Pamieci jest malo, wiec trzymamy tylko jeden wiersz f. Potrzebne stare wartosci zapamietujemy przy wystapieniu x
//    w A: s[j]=f[i-1][pb(j)-1] dla wszystkich j z b_j=x; przyda sie przy nastepnym x w A.
// 3. Wiersz jest niemalejacy, wiec nowa wartosc z pozycji j rozlewamy w prawo, dopoki cos poprawia. Razem O(nm).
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

const int N=15005;
int a[N],b[N],f[N],s[N],c[N];

void solve(){
    int n=rd(),m=rd();
    for(int i=1;i<=n;i++) a[i]=rd();
    for(int i=1;i<=m;i++) b[i]=rd(), s[i]=-N;
    vector<int> v(b+1,b+m+1);
    sort(v.begin(),v.end());
    v.erase(unique(v.begin(),v.end()),v.end());
    vector<vector<int>> pos(v.size());  // wystapienia wartosci w B
    for(int i=1;i<=m;i++) pos[lower_bound(v.begin(),v.end(),b[i])-v.begin()].pb(i);
    for(int i=1;i<=n;i++){
        size_t x=lower_bound(v.begin(),v.end(),a[i])-v.begin();
        if(x==v.size() || v[x]!=a[i]) continue;
        int last=0;  // poprzednie wystapienie w B
        for(int j:pos[x]){
            c[j]=s[j]+1;
            if(last) s[j]=f[last-1];
            last=j;
        }
        for(int j:pos[x]) for(int k=j;k<=m && f[k]<c[j];k++) f[k]=c[j];
    }
    cout<<2*f[m]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
