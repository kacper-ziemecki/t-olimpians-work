// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli jakies pole ma cene z [k,2k], to ono samo jest odpowiedzia. Pola drozsze niz 2k sa zakazane,
//    a wszystkie pozostale kosztuja mniej niz k.
// 2. Jesli istnieje dobra dzialka, to zawiera ja maksymalny prostokat bez zakazanych pol o sumie >=k.
// 3. Odwrotnie, z prostokata o sumie >2k zawsze wytniemy dobry: odrzucamy wiersze o sumie <k (suma zostaje
//    >k). Jesli wiersz ma sume >=k, bierzemy tylko jego i odrzucamy z niego po jednym polu (kazde <k).
// 4. Maksymalne prostokaty: wysokosci wolnych slupkow i stos dla kazdego wiersza, razem O(n^2).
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

// szybkie wczytywanie nieujemnych liczb
inline unsigned rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    unsigned x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

long long s[2005][2005],k;
int n,h[2005];
long long sum(int a,int b,int c,int d){    // kolumny a..c, wiersze b..d
    return s[d][c]-s[b-1][c]-s[d][a-1]+s[b-1][a-1];
}

void solve(){
    k=rd(); n=rd();
    for(int i=1;i<=n;i++){
        for(int j=1;j<=n;j++){
            long long x=rd();
            if(x>=k && x<=2*k){ cout << j << ' ' << i << ' ' << j << ' ' << i << endl; return; }
            s[i][j]=s[i-1][j]+s[i][j-1]-s[i-1][j-1]+x;
            h[j]= x>2*k ? 0 : h[j]+1;
        }
        vector<int> st={0};                // kolumny o rosnacych wysokosciach
        h[0]=h[n+1]=-1;
        for(int j=1;j<=n+1;j++){
            while(h[st.back()]>=max(h[j],0)){
                int H=h[st.back()];
                st.pop_back();
                int a=st.back()+1, b=i-H+1, c=j-1, d=i;
                if(!H || sum(a,b,c,d)<k) continue;
                while(sum(a,b,c,d)>2*k){
                    if(sum(a,b,c,b)<k) b++;
                    else if(d>b) d=b;      // sam ten wiersz wystarczy
                    else a++;
                }
                cout << a << ' ' << b << ' ' << c << ' ' << d << endl;
                return;
            }
            st.pb(j);
        }
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
