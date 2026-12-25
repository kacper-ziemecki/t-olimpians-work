// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. f[l][s][r] = ile jest ciagow l cyfr (zera wiodace dozwolone) o sumie s i reszcie r mod m.
//    Liczymy dokladajac pierwsza cyfre, a wartosci obcinamy do 2*10^18.
// 2. f[l][s][0] to liczba szukanych liczb majacych co najwyzej l cyfr, wiec dlugosc wyniku
//    to najmniejsze l, dla ktorego f[l][s][0] >= k (gdy l>200, odpowiedz to NIE).
// 3. Kolejne cyfry wybieramy od lewej: idziemy po d=0..9 i odejmujemy od k liczbe mozliwych
//    dokonczen, dopoki k sie nie miesci.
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

typedef unsigned long long ull;

const ull LIM=2000000000000000000ULL;
ull f[201][201][201];
int pw[201]; // 10^i mod m

void solve(){
    int s,m,q;
    cin>>s>>m>>q;
    pw[0]=1%m;
    for(int i=1;i<=200;i++) pw[i]=pw[i-1]*10%m;
    f[0][0][0]=1;
    for(int l=1;l<=200;l++)
        for(int d=0;d<10;d++){
            int t=d*pw[l-1]%m; // reszta dawana przez cyfre d na poczatku
            for(int a=d;a<=s;a++)
                for(int r=0,nr=t;r<m;r++){
                    ull &x=f[l][a][nr];
                    x=min(LIM,x+f[l-1][a-d][r]);
                    if(++nr==m) nr=0;
                }
        }
    while(q--){
        ull k;
        cin>>k;
        int l=1;
        while(l<=200 && f[l][s][0]<k) l++;
        if(l>200){ cout<<"NIE"<<endl; continue; }
        string res;
        int a=s,r=0; // brakujaca suma i reszta
        for(;l;l--)
            for(int d=0;d<10 && d<=a;d++){
                int nr=(r+m-d*pw[l-1]%m)%m;
                ull c=f[l-1][a-d][nr];
                if(k<=c){
                    res+=char('0'+d);
                    a-=d;
                    r=nr;
                    break;
                }
                k-=c;
            }
        cout<<res<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
